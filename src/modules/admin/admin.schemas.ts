import { z } from "zod";

export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const imageUrlSchema = z
  .string()
  .trim()
  .refine(
    (v) => v.startsWith("/") || /^https?:\/\/.+/i.test(v),
    "Valid image path (/...) or URL (http/https) required"
  );

export const productVariantInputSchema = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().trim().min(2).max(64),
  title: z.string().trim().min(1).max(120),
  attributes: z.record(z.string(), z.string()).default({}),
  pricePaise: z.number().int().min(100, "Price must be at least ₹1"),
  mrpPaise: z.number().int().min(100).nullable().optional(),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().default(true),
  initialStock: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(5),
});

export const productImageInputSchema = z.object({
  url: imageUrlSchema,
  cloudinaryPublicId: z.string().optional().nullable(),
  altText: z.string().trim().min(1).max(200),
  isPrimary: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const productUpsertSchema = z.object({
  name: z.string().trim().min(2).max(180),
  slug: z.string().trim().regex(slugRegex, "Slug must be lowercase kebab-case"),
  baseSku: z.string().trim().min(2).max(64),
  shortDescription: z.string().trim().max(400).optional().nullable(),
  description: z.string().trim().max(10000).optional().nullable(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  categoryIds: z.array(z.string().uuid()).min(1, "Select at least one category"),
  specifications: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(240),
      })
    )
    .default([]),
  weightGrams: z.number().min(0).nullable().optional(),
  lengthCm: z.number().min(0).nullable().optional(),
  widthCm: z.number().min(0).nullable().optional(),
  heightCm: z.number().min(0).nullable().optional(),
  hsnCode: z.string().trim().max(20).optional().nullable(),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  variants: z.array(productVariantInputSchema).min(1, "At least one variant required"),
  images: z.array(productImageInputSchema).default([]),
});

export const categoryUpsertSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(slugRegex, "Slug must be lowercase kebab-case"),
  parentId: z.string().uuid().nullable().optional(),
  description: z.string().trim().max(600).optional().nullable(),
  imageUrl: imageUrlSchema.optional().nullable().or(z.literal("")),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const couponUpsertSchema = z.object({
  code: z.string().trim().min(2).max(40).transform((v) => v.toUpperCase()),
  description: z.string().trim().max(300).optional().nullable(),
  discountType: z.enum(["PERCENTAGE", "FIXED_PAISE"]),
  discountValue: z.number().int().min(1),
  maxDiscountPaise: z.number().int().min(0).nullable().optional(),
  minOrderPaise: z.number().int().min(0).default(0),
  usageLimitGlobal: z.number().int().min(1).nullable().optional(),
  usageLimitPerCustomer: z.number().int().min(1).default(1),
  firstOrderOnly: z.boolean().default(false),
  startsAt: z.string().datetime().nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().default(true),
});

export const adminOrderStatusSchema = z.object({
  status: z.enum([
    "PENDING_PAYMENT",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "RETURN_REQUESTED",
    "RETURNED",
  ]),
  internalNotes: z.string().trim().max(1000).optional().nullable(),
  cancelledReason: z.string().trim().max(300).optional().nullable(),
});

export const adminManualShipmentSchema = z.object({
  provider: z.literal("MANUAL").optional().default("MANUAL"),
  courierName: z.string().trim().min(2).max(100),
  awbCode: z.string().trim().min(2).max(100),
  trackingUrl: z.string().url().optional().or(z.literal("")),
  markOrderShipped: z.boolean().default(true),
});

export const adminShiprocketShipmentSchema = z.object({
  provider: z.literal("SHIPROCKET"),
  pickupLocation: z.string().trim().min(2).max(100).optional(),
  weightGrams: z.number().int().min(100).max(50000).optional(),
  markOrderShipped: z.boolean().default(true),
});

export const adminShipmentCreateSchema = z.union([
  adminShiprocketShipmentSchema,
  adminManualShipmentSchema,
]);

export const cmsPageUpsertSchema = z.object({
  slug: z.string().trim().regex(slugRegex),
  title: z.string().trim().min(2).max(180),
  content: z.string().trim().min(1),
  pageType: z.enum(["LEGAL", "INFORMATIONAL", "LANDING"]).default("INFORMATIONAL"),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  isPublished: z.boolean().default(true),
});

export const faqUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  category: z.string().trim().min(2).max(80),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(3000),
  sortOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const blogPostUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().regex(slugRegex),
  title: z.string().trim().min(3).max(200),
  excerpt: z.string().trim().max(400).optional().nullable(),
  content: z.string().trim().min(20),
  coverImageUrl: z.string().url().optional().nullable().or(z.literal("")),
  authorName: z.string().trim().min(2).max(120),
  authorBio: z.string().trim().max(400).optional().nullable(),
  category: z.string().trim().min(2).max(80),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  isPublished: z.boolean().default(false),
});

export const storeSettingsUpdateSchema = z.object({
  brandName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(240),
  logoUrl: z.string().url().optional().nullable().or(z.literal("")),
  supportEmail: z.string().email().optional().nullable().or(z.literal("")),
  supportPhone: z.string().trim().max(30).optional().nullable().or(z.literal("")),
  whatsappNumber: z.string().trim().max(25).optional().nullable().or(z.literal("")),
  upiId: z.string().trim().max(100).optional().nullable().or(z.literal("")),
  upiPayeeName: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  gstin: z.string().trim().max(20).optional().nullable().or(z.literal("")),
  codEnabled: z.boolean(),
  codMaxPaise: z.number().int().min(0).nullable().optional(),
  flatShippingPaise: z.number().int().min(0),
  freeShippingThresholdPaise: z.number().int().min(0).nullable().optional(),
  taxInclusive: z.boolean(),
  businessAddress: z
    .object({
      line1: z.string().trim().max(200).optional(),
      city: z.string().trim().max(80).optional(),
      state: z.string().trim().max(80).optional(),
      pincode: z.string().trim().max(10).optional(),
    })
    .optional(),
  homepageConfig: z
    .object({
      announcementText: z.string().trim().max(240).optional(),
      heroOverline: z.string().trim().max(80).optional(),
      heroTitle: z.string().trim().max(160).optional(),
      heroSubtitle: z.string().trim().max(400).optional(),
      heroCtaLabel: z.string().trim().max(60).optional(),
      heroCtaHref: z.string().trim().max(120).optional(),
    })
    .optional(),
});

export const adminUserUpdateSchema = z.object({
  userId: z.string().uuid(),
  roleCode: z.enum([
    "SUPER_ADMIN",
    "ADMIN",
    "MANAGER",
    "STAFF",
    "SALESPERSON",
    "CUSTOMER",
  ]),
  isActive: z.boolean(),
});
