import "server-only";
import { prisma } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import type {
  AddressInput,
  UpdateProfileInput,
} from "./customers.schemas";
import type { ProductCardData } from "@/components/storefront/product-card";

/**
 * Ensures a CustomerProfile row exists for a given authenticated User ID.
 */
export async function ensureCustomerProfile(userId: string) {
  try {
    return await prisma.customerProfile.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  } catch (error) {
    const existing = await prisma.customerProfile.findUnique({
      where: { userId },
    });
    if (existing) {
      return existing;
    }
    throw error;
  }
}

export async function getCustomerProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      phone: true,
      roleCode: true,
      createdAt: true,
      customerProfile: true,
    },
  });

  if (!user) {
    throw new NotFoundError("User account not found");
  }

  const profile =
    user.customerProfile ?? (await ensureCustomerProfile(user.id));

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    phone: profile.phone ?? user.phone ?? "",
    whatsappOptIn: profile.whatsappOptIn,
    totalOrders: profile.totalOrders,
    totalSpentPaise: profile.totalSpentPaise,
    createdAt: user.createdAt,
  };
}

export async function updateCustomerProfile(
  userId: string,
  input: UpdateProfileInput
) {
  const phoneNormalized = input.phone ? input.phone : null;

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        name: input.name,
        phone: phoneNormalized,
      },
    });

    await tx.customerProfile.upsert({
      where: { userId },
      update: {
        phone: phoneNormalized,
        ...(input.whatsappOptIn !== undefined
          ? {
              whatsappOptIn: input.whatsappOptIn,
              whatsappOptInAt: input.whatsappOptIn ? new Date() : null,
            }
          : {}),
      },
      create: {
        userId,
        phone: phoneNormalized,
        whatsappOptIn: input.whatsappOptIn ?? false,
        whatsappOptInAt: input.whatsappOptIn ? new Date() : null,
      },
    });
  });

  return getCustomerProfile(userId);
}

export async function listAddresses(userId: string) {
  const profile = await ensureCustomerProfile(userId);
  return prisma.address.findMany({
    where: { customerId: profile.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

export async function createAddress(userId: string, input: AddressInput) {
  const profile = await ensureCustomerProfile(userId);

  return prisma.$transaction(async (tx) => {
    const existingCount = await tx.address.count({
      where: { customerId: profile.id },
    });
    const shouldBeDefault = input.isDefault || existingCount === 0;

    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: { customerId: profile.id },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        customerId: profile.id,
        label: input.label,
        recipientName: input.recipientName,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2 || null,
        landmark: input.landmark || null,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        country: input.country,
        isDefault: shouldBeDefault,
      },
    });
  });
}

export async function updateAddress(
  userId: string,
  addressId: string,
  input: AddressInput
) {
  const profile = await ensureCustomerProfile(userId);
  const existing = await prisma.address.findFirst({
    where: { id: addressId, customerId: profile.id },
  });

  if (!existing) {
    throw new NotFoundError("Address not found");
  }

  return prisma.$transaction(async (tx) => {
    if (input.isDefault) {
      await tx.address.updateMany({
        where: { customerId: profile.id },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id: existing.id },
      data: {
        label: input.label,
        recipientName: input.recipientName,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2 || null,
        landmark: input.landmark || null,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        country: input.country,
        isDefault: input.isDefault,
      },
    });
  });
}

export async function deleteAddress(userId: string, addressId: string) {
  const profile = await ensureCustomerProfile(userId);
  const existing = await prisma.address.findFirst({
    where: { id: addressId, customerId: profile.id },
  });

  if (!existing) {
    throw new NotFoundError("Address not found");
  }

  await prisma.$transaction(async (tx) => {
    await tx.address.delete({ where: { id: existing.id } });

    if (existing.isDefault) {
      const next = await tx.address.findFirst({
        where: { customerId: profile.id },
        orderBy: { createdAt: "desc" },
      });
      if (next) {
        await tx.address.update({
          where: { id: next.id },
          data: { isDefault: true },
        });
      }
    }
  });
}

export async function getCustomerWishlist(
  userId: string
): Promise<ProductCardData[]> {
  const profile = await ensureCustomerProfile(userId);
  const wishlist = await prisma.wishlist.findUnique({
    where: { customerId: profile.id },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: {
          product: {
            include: {
              categories: {
                include: { category: { select: { name: true } } },
              },
              images: {
                orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                take: 2,
              },
              variants: {
                where: { isActive: true },
                orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
                include: { inventory: true },
              },
            },
          },
        },
      },
    },
  });

  if (!wishlist) {
    return [];
  }

  return wishlist.items
    .filter((item) => item.product.status === "ACTIVE")
    .map((item): ProductCardData | null => {
      const p = item.product;
      const defaultVariant =
        p.variants.find((v) => v.isDefault) ?? p.variants[0];
      if (!defaultVariant) return null;

      const primaryImg = p.images.find((i) => i.isPrimary) ?? p.images[0];
      const secondaryImg = p.images.find((i) => i.url !== primaryImg?.url);
      const primaryCat =
        p.categories.find((c) => c.isPrimary) ?? p.categories[0];

      const totalAvail = p.variants.reduce((sum, v) => {
        const avail = v.inventory
          ? Math.max(0, v.inventory.onHand - v.inventory.reserved)
          : 0;
        return sum + avail;
      }, 0);

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        categoryName: primaryCat?.category.name ?? null,
        pricePaise: defaultVariant.pricePaise,
        mrpPaise: defaultVariant.mrpPaise,
        primaryImageUrl: primaryImg?.url ?? null,
        primaryImageAlt: primaryImg?.altText ?? p.name,
        secondaryImageUrl: secondaryImg?.url ?? null,
        inStock: totalAvail > 0,
        isFeatured: p.isFeatured,
      };
    })
    .filter((x): x is ProductCardData => x !== null);
}

export async function isProductWishlistedByUser(
  userId: string,
  productId: string
): Promise<boolean> {
  const existing = await prisma.wishlistItem.findFirst({
    where: {
      productId,
      wishlist: {
        customer: {
          userId,
        },
      },
    },
    select: { id: true },
  });
  return Boolean(existing);
}

export async function toggleWishlistItem(userId: string, productId: string) {
  const [product, deleted, existingProfile] = await Promise.all([
    prisma.product.findFirst({
      where: { id: productId, status: "ACTIVE" },
      select: { id: true },
    }),
    prisma.wishlistItem.deleteMany({
      where: {
        productId,
        wishlist: {
          customer: { userId },
        },
      },
    }),
    prisma.customerProfile.findUnique({
      where: { userId },
      select: { id: true, wishlist: { select: { id: true } } },
    }),
  ]);

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  if (deleted.count > 0) {
    return { wishlisted: false };
  }

  let wishlistId = existingProfile?.wishlist?.id;
  if (!wishlistId) {
    const profileId =
      existingProfile?.id ?? (await ensureCustomerProfile(userId)).id;
    const wishlist = await prisma.wishlist.upsert({
      where: { customerId: profileId },
      update: {},
      create: { customerId: profileId },
      select: { id: true },
    });
    wishlistId = wishlist.id;
  }

  await prisma.wishlistItem.createMany({
    data: [{ wishlistId, productId: product.id }],
    skipDuplicates: true,
  });

  return { wishlisted: true };
}

export async function listCustomerOrders(userId: string) {
  const profile = await ensureCustomerProfile(userId);
  return prisma.order.findMany({
    where: { customerId: profile.id },
    orderBy: { placedAt: "desc" },
    include: {
      items: true,
      shipments: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
}

export async function getCustomerOrderByNumber(
  userId: string,
  orderNumber: string
) {
  const profile = await ensureCustomerProfile(userId);
  const order = await prisma.order.findFirst({
    where: {
      orderNumber,
      customerId: profile.id,
    },
    include: {
      items: true,
      address: true,
      payments: {
        orderBy: { createdAt: "desc" },
      },
      shipments: {
        orderBy: { createdAt: "desc" },
        include: {
          events: {
            orderBy: { occurredAt: "desc" },
          },
        },
      },
    },
  });

  if (!order) {
    throw new NotFoundError("Order not found");
  }

  return order;
}
