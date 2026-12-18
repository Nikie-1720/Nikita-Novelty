import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import type { ProductCardData } from "@/components/storefront/product-card";
import type { ProductListQuery } from "./catalogue.schemas";

export interface ProductListResult {
  items: ProductCardData[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  dbConnected: boolean;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface ProductVariantDetail {
  id: string;
  sku: string;
  title: string;
  attributes: Record<string, string>;
  pricePaise: number;
  mrpPaise: number | null;
  isDefault: boolean;
  availableStock: number;
  lowStockThreshold: number;
}

export interface ProductImageDetail {
  id: string;
  url: string;
  altText: string;
  variantId: string | null;
  isPrimary: boolean;
}

export interface ProductReviewDetail {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  reviewerName: string;
  isVerifiedPurchase: boolean;
  createdAt: Date;
}

export interface ProductDetailDto {
  id: string;
  name: string;
  slug: string;
  baseSku: string;
  shortDescription: string | null;
  description: string | null;
  specifications: ProductSpecification[];
  weightGrams: number | null;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  isFeatured: boolean;
  primaryCategory: { id: string; name: string; slug: string } | null;
  variants: ProductVariantDetail[];
  images: ProductImageDetail[];
  reviews: ProductReviewDetail[];
  reviewSummary: {
    count: number;
    averageRating: number | null;
  };
  relatedProducts: ProductCardData[];
}

export interface CategoryDetailDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  parent: { name: string; slug: string } | null;
  children: Array<{ id: string; name: string; slug: string }>;
}

export interface CategoryWithCount {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  activeProductCount: number;
}

function mapProductToCard(product: {
  id: string;
  name: string;
  slug: string;
  isFeatured: boolean;
  categories: Array<{ isPrimary: boolean; category: { name: string } }>;
  images: Array<{ url: string; altText: string; isPrimary: boolean }>;
  variants: Array<{
    pricePaise: number;
    mrpPaise: number | null;
    isDefault: boolean;
    inventory: { onHand: number; reserved: number } | null;
  }>;
}): ProductCardData | null {
  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];
  if (!defaultVariant) {
    return null;
  }

  const primaryImage =
    product.images.find((img) => img.isPrimary) ?? product.images[0];
  const secondaryImage = product.images.find(
    (img) => img.url !== primaryImage?.url
  );
  const primaryCategory =
    product.categories.find((c) => c.isPrimary) ?? product.categories[0];

  const totalAvailable = product.variants.reduce((acc, v) => {
    const avail = v.inventory
      ? Math.max(0, v.inventory.onHand - v.inventory.reserved)
      : 0;
    return acc + avail;
  }, 0);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    categoryName: primaryCategory?.category.name ?? null,
    pricePaise: defaultVariant.pricePaise,
    mrpPaise: defaultVariant.mrpPaise,
    primaryImageUrl: primaryImage?.url ?? null,
    primaryImageAlt: primaryImage?.altText ?? product.name,
    secondaryImageUrl: secondaryImage?.url ?? null,
    inStock: totalAvailable > 0,
    isFeatured: product.isFeatured,
  };
}

/**
 * Lists individual item/colour cards for a category collection page so multi-variant
 * designs appear as individual items with their own variant photos rather than group images.
 */
export async function listCategoryIndividualCards(
  query: Partial<ProductListQuery> = {},
  options: { onePerProduct?: boolean } = {}
): Promise<ProductListResult> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 100;
  const sort = query.sort ?? "featured";

  if (!hasDatabaseConfig()) {
    return {
      items: [],
      meta: { page, limit, total: 0, totalPages: 0 },
      dbConnected: false,
    };
  }

  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",
    variants: {
      some: {
        isActive: true,
        ...(query.minPriceRupees !== undefined
          ? { pricePaise: { gte: Math.round(query.minPriceRupees * 100) } }
          : {}),
        ...(query.maxPriceRupees !== undefined
          ? { pricePaise: { lte: Math.round(query.maxPriceRupees * 100) } }
          : {}),
      },
    },
  };

  if (query.category) {
    where.categories = {
      some: {
        category: {
          slug: query.category,
          isActive: true,
        },
      },
    };
  }

  if (query.featured !== undefined) {
    where.isFeatured = query.featured;
  }

  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { shortDescription: { contains: query.q, mode: "insensitive" } },
      { baseSku: { contains: query.q, mode: "insensitive" } },
      {
        variants: {
          some: {
            isActive: true,
            OR: [
              { sku: { contains: query.q, mode: "insensitive" } },
              { title: { contains: query.q, mode: "insensitive" } },
            ],
          },
        },
      },
      {
        categories: {
          some: {
            category: {
              name: { contains: query.q, mode: "insensitive" },
            },
          },
        },
      },
    ];
  }

  try {
    const allMatched = await prisma.product.findMany({
      where,
      orderBy:
        sort === "newest"
          ? [{ createdAt: "desc" }]
          : [{ isFeatured: "desc" }, { createdAt: "desc" }],
      include: {
        categories: {
          include: { category: { select: { name: true } } },
        },
        images: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          select: { url: true, altText: true, isPrimary: true, variantId: true },
        },
        variants: {
          where: { isActive: true },
          orderBy: options.onePerProduct
            ? [{ isDefault: "desc" }, { sortOrder: "asc" }]
            : [{ sortOrder: "asc" }, { isDefault: "desc" }],
          select: {
            id: true,
            title: true,
            attributes: true,
            pricePaise: true,
            mrpPaise: true,
            isDefault: true,
            inventory: { select: { onHand: true, reserved: true } },
          },
        },
      },
    });

    const minPaise =
      query.minPriceRupees !== undefined
        ? Math.round(query.minPriceRupees * 100)
        : undefined;
    const maxPaise =
      query.maxPriceRupees !== undefined
        ? Math.round(query.maxPriceRupees * 100)
        : undefined;

    const expanded: ProductCardData[] = [];

    for (const product of allMatched) {
      const variantImages = new Map<string, { url: string; altText: string }>();
      for (const img of product.images) {
        if (img.variantId && !variantImages.has(img.variantId)) {
          variantImages.set(img.variantId, {
            url: img.url,
            altText: img.altText,
          });
        }
      }

      if (variantImages.size === 0) {
        const fallbackCard = mapProductToCard(product);
        if (fallbackCard) {
          expanded.push(fallbackCard);
        }
        continue;
      }

      const primaryCategory =
        product.categories.find((c) => c.isPrimary) ?? product.categories[0];
      const categoryName = primaryCategory?.category.name ?? null;
      const seenImageUrls = new Set<string>();
      const distinctColors = Array.from(
        new Set(
          product.variants
            .map((v) =>
              typeof v.attributes === "object" && v.attributes !== null
                ? (v.attributes as Record<string, string>).color?.trim()
                : undefined
            )
            .filter((c): c is string => Boolean(c))
        )
      );
      const distinctSizes = Array.from(
        new Set(
          product.variants
            .map((v) =>
              typeof v.attributes === "object" && v.attributes !== null
                ? (v.attributes as Record<string, string>).size?.trim()
                : undefined
            )
            .filter((s): s is string => Boolean(s))
        )
      );

      for (const variant of product.variants) {
        if (minPaise !== undefined && variant.pricePaise < minPaise) continue;
        if (maxPaise !== undefined && variant.pricePaise > maxPaise) continue;

        const vImg =
          variantImages.get(variant.id) ??
          (product.images[0]
            ? { url: product.images[0].url, altText: product.images[0].altText }
            : undefined);
        if (!vImg) continue;
        if (!options.onePerProduct) {
          if (seenImageUrls.has(vImg.url)) continue;
          seenImageUrls.add(vImg.url);
        }

        const available = variant.inventory
          ? Math.max(0, variant.inventory.onHand - variant.inventory.reserved)
          : 0;
        const attrs =
          typeof variant.attributes === "object" && variant.attributes !== null
            ? (variant.attributes as Record<string, string>)
            : {};

        let variantLabel: string | null = attrs.color ?? variant.title ?? null;
        if (options.onePerProduct) {
          if (distinctColors.length > 1 && distinctSizes.length > 1) {
            variantLabel = `${distinctSizes.length} Sizes · ${distinctColors.length} Colours`;
          } else if (distinctColors.length > 1) {
            variantLabel = `${distinctColors.length} Colours Available`;
          } else if (distinctSizes.length > 1) {
            variantLabel = `${distinctSizes.length} Sizes / Styles Available`;
          } else {
            variantLabel = attrs.color ?? null;
          }
        }

        expanded.push({
          id: options.onePerProduct ? product.id : variant.id,
          name: product.name,
          slug: product.slug,
          href: options.onePerProduct
            ? `/products/${product.slug}`
            : `/products/${product.slug}?variant=${encodeURIComponent(variant.id)}`,
          variantLabel,
          categoryName,
          pricePaise: variant.pricePaise,
          mrpPaise: variant.mrpPaise,
          primaryImageUrl: vImg.url,
          primaryImageAlt: vImg.altText || `${product.name} — ${variant.title}`,
          secondaryImageUrl: null,
          inStock: available > 0,
          isFeatured: product.isFeatured,
        });

        if (options.onePerProduct) {
          break;
        }
      }
    }

    let filtered = query.inStock
      ? expanded.filter((item) => item.inStock)
      : expanded;

    if (sort === "price_asc") {
      filtered = [...filtered].sort((a, b) => a.pricePaise - b.pricePaise);
    } else if (sort === "price_desc") {
      filtered = [...filtered].sort((a, b) => b.pricePaise - a.pricePaise);
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return {
      items: paginated,
      meta: { page, limit, total, totalPages },
      dbConnected: true,
    };
  } catch {
    return {
      items: [],
      meta: { page, limit, total: 0, totalPages: 0 },
      dbConnected: false,
    };
  }
}

/**
 * Lists active storefront products with server-side filtering, sorting, and pagination.
 */
export async function listProducts(
  query: Partial<ProductListQuery> = {}
): Promise<ProductListResult> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 12;
  const sort = query.sort ?? "featured";

  if (!hasDatabaseConfig()) {
    return {
      items: [],
      meta: { page, limit, total: 0, totalPages: 0 },
      dbConnected: false,
    };
  }

  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",
    variants: {
      some: {
        isActive: true,
        ...(query.minPriceRupees !== undefined
          ? { pricePaise: { gte: Math.round(query.minPriceRupees * 100) } }
          : {}),
        ...(query.maxPriceRupees !== undefined
          ? { pricePaise: { lte: Math.round(query.maxPriceRupees * 100) } }
          : {}),
      },
    },
  };

  if (query.category) {
    where.categories = {
      some: {
        category: {
          slug: query.category,
          isActive: true,
        },
      },
    };
  }

  if (query.featured !== undefined) {
    where.isFeatured = query.featured;
  }

  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { shortDescription: { contains: query.q, mode: "insensitive" } },
      { baseSku: { contains: query.q, mode: "insensitive" } },
      {
        variants: {
          some: {
            isActive: true,
            OR: [
              { sku: { contains: query.q, mode: "insensitive" } },
              { title: { contains: query.q, mode: "insensitive" } },
            ],
          },
        },
      },
      {
        categories: {
          some: {
            category: {
              name: { contains: query.q, mode: "insensitive" },
            },
          },
        },
      },
    ];
  }

  try {
    const allMatched = await prisma.product.findMany({
      where,
      orderBy:
        sort === "newest"
          ? [{ createdAt: "desc" }]
          : [{ isFeatured: "desc" }, { createdAt: "desc" }],
      include: {
        categories: {
          include: { category: { select: { name: true } } },
        },
        images: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 2,
          select: { url: true, altText: true, isPrimary: true },
        },
        variants: {
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
          select: {
            pricePaise: true,
            mrpPaise: true,
            isDefault: true,
            inventory: { select: { onHand: true, reserved: true } },
          },
        },
      },
    });

    let mapped = allMatched
      .map(mapProductToCard)
      .filter((item): item is ProductCardData => item !== null);

    if (query.inStock) {
      mapped = mapped.filter((item) => item.inStock);
    }

    if (sort === "price_asc") {
      mapped.sort((a, b) => a.pricePaise - b.pricePaise);
    } else if (sort === "price_desc") {
      mapped.sort((a, b) => b.pricePaise - a.pricePaise);
    }

    const total = mapped.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const paginated = mapped.slice(start, start + limit);

    return {
      items: paginated,
      meta: { page, limit, total, totalPages },
      dbConnected: true,
    };
  } catch {
    return {
      items: [],
      meta: { page, limit, total: 0, totalPages: 0 },
      dbConnected: false,
    };
  }
}

/**
 * Fetches full active product details by slug along with live variant stock and approved reviews.
 */
export async function getProductBySlug(
  slug: string
): Promise<ProductDetailDto | null> {
  if (!hasDatabaseConfig()) {
    return null;
  }

  try {
    const product = await prisma.product.findFirst({
      where: { slug, status: "ACTIVE" },
      include: {
        categories: {
          include: { category: { select: { id: true, name: true, slug: true } } },
        },
        images: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        },
        variants: {
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
          include: {
            inventory: true,
          },
        },
        reviews: {
          where: { status: "APPROVED" },
          orderBy: { createdAt: "desc" },
          take: 20,
          include: {
            customer: {
              include: { user: { select: { name: true } } },
            },
          },
        },
      },
    });

    if (!product || product.variants.length === 0) {
      return null;
    }

    const primaryCategoryLink =
      product.categories.find((c) => c.isPrimary) ?? product.categories[0];
    const primaryCategory = primaryCategoryLink?.category ?? null;

    let relatedProducts: ProductCardData[] = [];
    if (primaryCategory) {
      const relatedRows = await prisma.product.findMany({
        where: {
          status: "ACTIVE",
          id: { not: product.id },
          categories: { some: { categoryId: primaryCategory.id } },
        },
        take: 4,
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        include: {
          categories: { include: { category: { select: { name: true } } } },
          images: {
            orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
            take: 2,
            select: { url: true, altText: true, isPrimary: true },
          },
          variants: {
            where: { isActive: true },
            orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
            select: {
              pricePaise: true,
              mrpPaise: true,
              isDefault: true,
              inventory: { select: { onHand: true, reserved: true } },
            },
          },
        },
      });
      relatedProducts = relatedRows
        .map(mapProductToCard)
        .filter((item): item is ProductCardData => item !== null);
    }

    const specsRaw = Array.isArray(product.specifications)
      ? product.specifications
      : [];
    const specifications: ProductSpecification[] = specsRaw
      .filter(
        (s): s is { key: string; value: string } =>
          typeof s === "object" &&
          s !== null &&
          typeof (s as { key?: unknown }).key === "string" &&
          typeof (s as { value?: unknown }).value === "string"
      )
      .map((s) => ({ key: s.key, value: s.value }));

    const reviewCount = product.reviews.length;
    const averageRating =
      reviewCount > 0
        ? Number(
            (
              product.reviews.reduce((sum, r) => sum + r.rating, 0) /
              reviewCount
            ).toFixed(1)
          )
        : null;

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      baseSku: product.baseSku,
      shortDescription: product.shortDescription,
      description: product.description,
      specifications,
      weightGrams: product.weightGrams ? Number(product.weightGrams) : null,
      lengthCm: product.lengthCm ? Number(product.lengthCm) : null,
      widthCm: product.widthCm ? Number(product.widthCm) : null,
      heightCm: product.heightCm ? Number(product.heightCm) : null,
      seoTitle: product.seoTitle,
      seoDescription: product.seoDescription,
      canonicalUrl: product.canonicalUrl,
      isFeatured: product.isFeatured,
      primaryCategory,
      variants: product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        title: v.title,
        attributes:
          typeof v.attributes === "object" && v.attributes !== null
            ? (v.attributes as Record<string, string>)
            : {},
        pricePaise: v.pricePaise,
        mrpPaise: v.mrpPaise,
        isDefault: v.isDefault,
        availableStock: v.inventory
          ? Math.max(0, v.inventory.onHand - v.inventory.reserved)
          : 0,
        lowStockThreshold: v.inventory?.lowStockThreshold ?? 5,
      })),
      images: product.images.map((img) => ({
        id: img.id,
        url: img.url,
        altText: img.altText,
        variantId: img.variantId,
        isPrimary: img.isPrimary,
      })),
      reviews: product.reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        reviewerName: r.customer.user.name,
        isVerifiedPurchase: r.isVerifiedPurchase,
        createdAt: r.createdAt,
      })),
      reviewSummary: {
        count: reviewCount,
        averageRating,
      },
      relatedProducts,
    };
  } catch {
    return null;
  }
}

/**
 * Fetches an active category by slug including parent and active subcategories.
 */
export async function getCategoryBySlug(
  slug: string
): Promise<CategoryDetailDto | null> {
  if (!hasDatabaseConfig()) {
    return null;
  }

  try {
    const category = await prisma.category.findFirst({
      where: { slug, isActive: true },
      include: {
        parent: { select: { name: true, slug: true } },
        children: {
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
          select: { id: true, name: true, slug: true },
        },
      },
    });

    if (!category) {
      return null;
    }

    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.imageUrl,
      seoTitle: category.seoTitle,
      seoDescription: category.seoDescription,
      parent: category.parent,
      children: category.children,
    };
  } catch {
    return null;
  }
}

/**
 * Lists all active categories with counts of active products.
 */
export async function listAllActiveCategories(): Promise<CategoryWithCount[]> {
  if (!hasDatabaseConfig()) {
    return [];
  }

  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        products: {
          where: { product: { status: "ACTIVE" } },
          select: { productId: true },
        },
      },
    });

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: cat.imageUrl,
      activeProductCount: cat.products.length,
    }));
  } catch {
    return [];
  }
}
