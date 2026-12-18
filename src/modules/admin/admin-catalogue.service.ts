import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ConflictError, NotFoundError, UnprocessableError } from "@/lib/errors";
import { recordAuditLog } from "@/modules/audit/audit.service";
import type { AuthenticatedContext } from "@/modules/auth/rbac";
import type { z } from "zod";
import type {
  categoryUpsertSchema,
  productUpsertSchema,
} from "./admin.schemas";

type ProductUpsertInput = z.infer<typeof productUpsertSchema>;
type CategoryUpsertInput = z.infer<typeof categoryUpsertSchema>;

export async function listAdminProducts(params: {
  q?: string;
  status?: "DRAFT" | "ACTIVE" | "ARCHIVED";
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 20));

  const where: Prisma.ProductWhereInput = {
    ...(params.status ? { status: params.status } : {}),
    ...(params.q
      ? {
          OR: [
            { name: { contains: params.q, mode: "insensitive" } },
            { baseSku: { contains: params.q, mode: "insensitive" } },
            { slug: { contains: params.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        categories: {
          include: { category: { select: { name: true } } },
        },
        variants: {
          orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
          include: { inventory: true },
        },
        images: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 1,
        },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getAdminProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      categories: true,
      variants: {
        orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
        include: { inventory: true },
      },
      images: {
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
      },
    },
  });

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  return product;
}

export async function createAdminProduct(
  input: ProductUpsertInput,
  actor: AuthenticatedContext
) {
  const existing = await prisma.product.findFirst({
    where: { OR: [{ slug: input.slug }, { baseSku: input.baseSku }] },
    select: { id: true },
  });

  if (existing) {
    throw new ConflictError("A product with this slug or base SKU already exists.");
  }

  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        name: input.name,
        slug: input.slug,
        baseSku: input.baseSku,
        shortDescription: input.shortDescription || null,
        description: input.description || null,
        status: input.status,
        isFeatured: input.isFeatured,
        specifications: input.specifications as Prisma.InputJsonValue,
        weightGrams: input.weightGrams ?? null,
        lengthCm: input.lengthCm ?? null,
        widthCm: input.widthCm ?? null,
        heightCm: input.heightCm ?? null,
        hsnCode: input.hsnCode || null,
        seoTitle: input.seoTitle || null,
        seoDescription: input.seoDescription || null,
        categories: {
          create: input.categoryIds.map((catId, idx) => ({
            categoryId: catId,
            isPrimary: idx === 0,
          })),
        },
        images: {
          create: input.images.map((img, idx) => ({
            url: img.url,
            cloudinaryPublicId: img.cloudinaryPublicId ?? null,
            altText: img.altText,
            isPrimary: img.isPrimary || idx === 0,
            sortOrder: img.sortOrder ?? idx,
          })),
        },
      },
    });

    for (let idx = 0; idx < input.variants.length; idx++) {
      const v = input.variants[idx]!;
      const variant = await tx.productVariant.create({
        data: {
          productId: product.id,
          sku: v.sku,
          title: v.title,
          attributes: v.attributes as Prisma.InputJsonValue,
          pricePaise: v.pricePaise,
          mrpPaise: v.mrpPaise ?? null,
          isDefault: v.isDefault || idx === 0,
          isActive: v.isActive,
          sortOrder: idx,
        },
      });

      const inv = await tx.inventory.create({
        data: {
          variantId: variant.id,
          onHand: v.initialStock,
          reserved: 0,
          lowStockThreshold: v.lowStockThreshold,
        },
      });

      if (v.initialStock > 0) {
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: inv.id,
            type: "RESTOCK",
            quantityDelta: v.initialStock,
            previousOnHand: 0,
            newOnHand: v.initialStock,
            referenceType: "ADMIN_CREATE",
            referenceId: product.id,
            reason: "Initial stock on product creation",
            actorUserId: actor.userId,
          },
        });
      }
    }

    await recordAuditLog(
      {
        actorUserId: actor.userId,
        actorRole: actor.roleCode,
        action: "PRODUCT_CREATED",
        entityType: "Product",
        entityId: product.id,
        afterState: { name: product.name, slug: product.slug, status: product.status },
      },
      tx
    );

    return product;
  });
}

export async function updateAdminProduct(
  productId: string,
  input: ProductUpsertInput,
  actor: AuthenticatedContext
) {
  const existing = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: true },
  });

  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.product.update({
      where: { id: productId },
      data: {
        name: input.name,
        slug: input.slug,
        baseSku: input.baseSku,
        shortDescription: input.shortDescription || null,
        description: input.description || null,
        status: input.status,
        isFeatured: input.isFeatured,
        specifications: input.specifications as Prisma.InputJsonValue,
        weightGrams: input.weightGrams ?? null,
        lengthCm: input.lengthCm ?? null,
        widthCm: input.widthCm ?? null,
        heightCm: input.heightCm ?? null,
        hsnCode: input.hsnCode || null,
        seoTitle: input.seoTitle || null,
        seoDescription: input.seoDescription || null,
      },
    });

    await tx.productCategory.deleteMany({ where: { productId } });
    await tx.productCategory.createMany({
      data: input.categoryIds.map((categoryId, idx) => ({
        productId,
        categoryId,
        isPrimary: idx === 0,
      })),
    });

    const existingImages = await tx.productImage.findMany({
      where: { productId },
      select: { url: true, variantId: true },
    });
    const variantIdByUrl = new Map<string, string>();
    for (const img of existingImages) {
      if (img.variantId && !variantIdByUrl.has(img.url)) {
        variantIdByUrl.set(img.url, img.variantId);
      }
    }

    await tx.productImage.deleteMany({ where: { productId } });
    if (input.images.length > 0) {
      await tx.productImage.createMany({
        data: input.images.map((img, idx) => ({
          productId,
          variantId: variantIdByUrl.get(img.url) ?? null,
          url: img.url,
          cloudinaryPublicId: img.cloudinaryPublicId ?? null,
          altText: img.altText,
          isPrimary: img.isPrimary || idx === 0,
          sortOrder: img.sortOrder ?? idx,
        })),
      });
    }

    for (let idx = 0; idx < input.variants.length; idx++) {
      const v = input.variants[idx]!;
      if (v.id && existing.variants.some((ev) => ev.id === v.id)) {
        await tx.productVariant.update({
          where: { id: v.id },
          data: {
            sku: v.sku,
            title: v.title,
            attributes: v.attributes as Prisma.InputJsonValue,
            pricePaise: v.pricePaise,
            mrpPaise: v.mrpPaise ?? null,
            isDefault: v.isDefault || idx === 0,
            isActive: v.isActive,
            sortOrder: idx,
          },
        });
      } else {
        const createdVariant = await tx.productVariant.create({
          data: {
            productId,
            sku: v.sku,
            title: v.title,
            attributes: v.attributes as Prisma.InputJsonValue,
            pricePaise: v.pricePaise,
            mrpPaise: v.mrpPaise ?? null,
            isDefault: v.isDefault || idx === 0,
            isActive: v.isActive,
            sortOrder: idx,
          },
        });

        await tx.inventory.create({
          data: {
            variantId: createdVariant.id,
            onHand: v.initialStock,
            reserved: 0,
            lowStockThreshold: v.lowStockThreshold,
          },
        });
      }
    }

    await recordAuditLog(
      {
        actorUserId: actor.userId,
        actorRole: actor.roleCode,
        action: "PRODUCT_UPDATED",
        entityType: "Product",
        entityId: productId,
        beforeState: { name: existing.name, status: existing.status },
        afterState: { name: updated.name, status: updated.status },
      },
      tx
    );

    return updated;
  });
}

export async function archiveAdminProduct(
  productId: string,
  actor: AuthenticatedContext
) {
  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) throw new NotFoundError("Product not found");

  const updated = await prisma.product.update({
    where: { id: productId },
    data: { status: "ARCHIVED" },
  });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "PRODUCT_ARCHIVED",
    entityType: "Product",
    entityId: productId,
    beforeState: { status: existing.status },
    afterState: { status: "ARCHIVED" },
  });

  return updated;
}

export async function listAdminCategories() {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      parent: { select: { id: true, name: true } },
      _count: { select: { products: true, children: true } },
    },
  });
}

export async function createAdminCategory(
  input: CategoryUpsertInput,
  actor: AuthenticatedContext
) {
  const created = await prisma.category.create({
    data: {
      name: input.name,
      slug: input.slug,
      parentId: input.parentId || null,
      description: input.description || null,
      imageUrl: input.imageUrl || null,
      seoTitle: input.seoTitle || null,
      seoDescription: input.seoDescription || null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    },
  });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "CATEGORY_CREATED",
    entityType: "Category",
    entityId: created.id,
    afterState: { name: created.name, slug: created.slug },
  });

  return created;
}

export async function updateAdminCategory(
  categoryId: string,
  input: CategoryUpsertInput,
  actor: AuthenticatedContext
) {
  const existing = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!existing) throw new NotFoundError("Category not found");

  const updated = await prisma.category.update({
    where: { id: categoryId },
    data: {
      name: input.name,
      slug: input.slug,
      parentId: input.parentId || null,
      description: input.description || null,
      imageUrl: input.imageUrl || null,
      seoTitle: input.seoTitle || null,
      seoDescription: input.seoDescription || null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    },
  });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "CATEGORY_UPDATED",
    entityType: "Category",
    entityId: categoryId,
    beforeState: { name: existing.name, isActive: existing.isActive },
    afterState: { name: updated.name, isActive: updated.isActive },
  });

  return updated;
}

export async function deleteAdminCategory(
  categoryId: string,
  actor: AuthenticatedContext
) {
  const cat = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { _count: { select: { products: true, children: true } } },
  });
  if (!cat) throw new NotFoundError("Category not found");
  if (cat._count.products > 0 || cat._count.children > 0) {
    throw new UnprocessableError(
      "Cannot delete category with linked products or subcategories. Deactivate it instead."
    );
  }

  await prisma.category.delete({ where: { id: categoryId } });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "CATEGORY_DELETED",
    entityType: "Category",
    entityId: categoryId,
    beforeState: { name: cat.name, slug: cat.slug },
  });
}

export async function listAdminInventory() {
  const [items, recentTransactions] = await Promise.all([
    prisma.inventory.findMany({
      orderBy: [{ onHand: "asc" }],
      include: {
        variant: {
          include: {
            product: { select: { id: true, name: true, slug: true, status: true } },
          },
        },
      },
    }),
    prisma.inventoryTransaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        inventory: {
          include: {
            variant: {
              select: {
                sku: true,
                title: true,
                product: { select: { name: true } },
              },
            },
          },
        },
      },
    }),
  ]);

  return { items, recentTransactions };
}
