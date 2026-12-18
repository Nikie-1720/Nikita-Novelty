import { z } from "zod";

export const productSortValues = [
  "featured",
  "newest",
  "price_asc",
  "price_desc",
] as const;

export type ProductSort = (typeof productSortValues)[number];

export const productListQuerySchema = z.object({
  category: z.string().trim().min(1).max(120).optional(),
  q: z.string().trim().min(1).max(120).optional(),
  minPriceRupees: z.coerce.number().min(0).max(10_000_000).optional(),
  maxPriceRupees: z.coerce.number().min(0).max(10_000_000).optional(),
  inStock: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  featured: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  sort: z.enum(productSortValues).default("featured"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(120).default(12),
});

export type ProductListQuery = z.infer<typeof productListQuerySchema>;
