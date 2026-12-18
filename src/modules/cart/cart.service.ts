import "server-only";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { DB_TX_OPTIONS, prisma, shouldUseSecureCookie } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import { NotFoundError, UnprocessableError } from "@/lib/errors";
import { calculateLineTotalPaise } from "@/lib/money";
import { getServerSessionContext } from "@/modules/auth/rbac";
import { ensureCustomerProfile } from "@/modules/customers/customers.service";
import { validateCouponForCart } from "@/modules/promotions/promotions.service";

export const GUEST_CART_COOKIE = "nn_guest_cart";

export interface HydratedCartItem {
  id: string;
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantTitle: string;
  sku: string;
  imageUrl: string | null;
  quantity: number;
  unitPricePaise: number;
  unitMrpPaise: number | null;
  lineTotalPaise: number;
  availableStock: number;
  inStock: boolean;
}

export interface HydratedCart {
  id: string | null;
  items: HydratedCartItem[];
  itemCount: number;
  subtotalPaise: number;
  couponCode: string | null;
  couponError: string | null;
  discountPaise: number;
  estimatedShippingPaise: number;
  freeShippingThresholdPaise: number | null;
  estimatedTotalPaise: number;
  hasOutOfStockItems: boolean;
}

const EMPTY_CART: HydratedCart = {
  id: null,
  items: [],
  itemCount: 0,
  subtotalPaise: 0,
  couponCode: null,
  couponError: null,
  discountPaise: 0,
  estimatedShippingPaise: 0,
  freeShippingThresholdPaise: null,
  estimatedTotalPaise: 0,
  hasOutOfStockItems: false,
};

async function resolveCartOwner(createIfMissing: boolean): Promise<{
  cartId: string | null;
  customerProfileId: string | null;
}> {
  const session = await getServerSessionContext();
  const cookieStore = await cookies();
  const guestToken = cookieStore.get(GUEST_CART_COOKIE)?.value ?? null;

  if (session) {
    const profile = await ensureCustomerProfile(session.userId);
    if (guestToken) {
      await mergeGuestCartIntoCustomer(guestToken, profile.id);
      cookieStore.delete(GUEST_CART_COOKIE);
    }

    let cart = await prisma.cart.findUnique({
      where: { customerId: profile.id },
      select: { id: true },
    });

    if (!cart && createIfMissing) {
      cart = await prisma.cart.create({
        data: { customerId: profile.id },
        select: { id: true },
      });
    }

    return {
      cartId: cart?.id ?? null,
      customerProfileId: profile.id,
    };
  }

  if (guestToken) {
    const cart = await prisma.cart.findUnique({
      where: { guestToken },
      select: { id: true },
    });
    if (cart) {
      return { cartId: cart.id, customerProfileId: null };
    }
  }

  if (!createIfMissing) {
    return { cartId: null, customerProfileId: null };
  }

  const newToken = randomUUID();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
  const cart = await prisma.cart.create({
    data: { guestToken: newToken, expiresAt },
    select: { id: true },
  });

  cookieStore.set(GUEST_CART_COOKIE, newToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return { cartId: cart.id, customerProfileId: null };
}

/**
 * Merges a guest session cart into the authenticated customer's persistent cart.
 */
export async function mergeGuestCartIntoCustomer(
  guestToken: string,
  customerProfileId: string
) {
  const guestCart = await prisma.cart.findUnique({
    where: { guestToken },
    include: { items: true },
  });
  if (!guestCart) return;

  await prisma.$transaction(async (tx) => {
    const customerCart = await tx.cart.findUnique({
      where: { customerId: customerProfileId },
      include: { items: true },
    });

    if (!customerCart) {
      await tx.cart.update({
        where: { id: guestCart.id },
        data: { customerId: customerProfileId, guestToken: null, expiresAt: null },
      });
      return;
    }

    for (const guestItem of guestCart.items) {
      const existing = customerCart.items.find(
        (ci) => ci.variantId === guestItem.variantId
      );
      if (existing) {
        await tx.cartItem.update({
          where: { id: existing.id },
          data: { quantity: Math.min(20, existing.quantity + guestItem.quantity) },
        });
      } else {
        await tx.cartItem.create({
          data: {
            cartId: customerCart.id,
            variantId: guestItem.variantId,
            quantity: guestItem.quantity,
          },
        });
      }
    }

    if (!customerCart.couponCode && guestCart.couponCode) {
      await tx.cart.update({
        where: { id: customerCart.id },
        data: { couponCode: guestCart.couponCode },
      });
    }

    await tx.cart.delete({ where: { id: guestCart.id } });
  }, DB_TX_OPTIONS);
}

/**
 * Loads the caller's cart and recalculates all prices, stock, coupon discounts,
 * and estimated shipping strictly on the server from PostgreSQL records.
 */
export async function getHydratedCart(): Promise<HydratedCart> {
  if (!hasDatabaseConfig()) {
    return EMPTY_CART;
  }

  try {
    const { cartId, customerProfileId } = await resolveCartOwner(false);
    if (!cartId) {
      return EMPTY_CART;
    }

    const [cart, settings] = await Promise.all([
      prisma.cart.findUnique({
        where: { id: cartId },
        include: {
          items: {
            orderBy: { createdAt: "asc" },
            include: {
              variant: {
                include: {
                  inventory: true,
                  images: {
                    orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                    take: 1,
                  },
                  product: {
                    include: {
                      categories: { select: { categoryId: true } },
                      images: {
                        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                        take: 1,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.storeSettings.findUnique({ where: { id: "default" } }),
    ]);

    if (!cart) {
      return EMPTY_CART;
    }

    const activeItems = cart.items.filter(
      (i) => i.variant.isActive && i.variant.product.status === "ACTIVE"
    );

    const hydratedItems: HydratedCartItem[] = activeItems.map((item) => {
      const availableStock = item.variant.inventory
        ? Math.max(
            0,
            item.variant.inventory.onHand - item.variant.inventory.reserved
          )
        : 0;
      const lineTotalPaise = calculateLineTotalPaise(
        item.variant.pricePaise,
        item.quantity
      );
      return {
        id: item.id,
        variantId: item.variant.id,
        productId: item.variant.product.id,
        productName: item.variant.product.name,
        productSlug: item.variant.product.slug,
        variantTitle: item.variant.title,
        sku: item.variant.sku,
        imageUrl:
          item.variant.images[0]?.url ?? item.variant.product.images[0]?.url ?? null,
        quantity: item.quantity,
        unitPricePaise: item.variant.pricePaise,
        unitMrpPaise: item.variant.mrpPaise,
        lineTotalPaise,
        availableStock,
        inStock: availableStock >= item.quantity && availableStock > 0,
      };
    });

    const subtotalPaise = hydratedItems.reduce(
      (sum, item) => sum + item.lineTotalPaise,
      0
    );
    const itemCount = hydratedItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    let couponCode = cart.couponCode;
    let couponError: string | null = null;
    let discountPaise = 0;

    if (couponCode && hydratedItems.length > 0) {
      const couponItems = activeItems.map((item) => ({
        productId: item.variant.product.id,
        categoryIds: item.variant.product.categories.map((c) => c.categoryId),
        lineTotalPaise: calculateLineTotalPaise(
          item.variant.pricePaise,
          item.quantity
        ),
      }));
      const evalResult = await validateCouponForCart(
        couponCode,
        couponItems,
        customerProfileId
      );
      if (evalResult.valid) {
        discountPaise = evalResult.discountPaise;
      } else {
        couponError = evalResult.reason;
        couponCode = null;
        await prisma.cart.update({
          where: { id: cart.id },
          data: { couponCode: null },
        });
      }
    }

    const netAfterDiscount = Math.max(0, subtotalPaise - discountPaise);
    const freeThreshold = settings?.freeShippingThresholdPaise ?? null;
    const flatShipping = settings?.flatShippingPaise ?? 0;

    const estimatedShippingPaise =
      hydratedItems.length === 0
        ? 0
        : freeThreshold !== null && netAfterDiscount >= freeThreshold
          ? 0
          : flatShipping;

    return {
      id: cart.id,
      items: hydratedItems,
      itemCount,
      subtotalPaise,
      couponCode,
      couponError,
      discountPaise,
      estimatedShippingPaise,
      freeShippingThresholdPaise: freeThreshold,
      estimatedTotalPaise: netAfterDiscount + estimatedShippingPaise,
      hasOutOfStockItems: hydratedItems.some((item) => !item.inStock),
    };
  } catch {
    return EMPTY_CART;
  }
}

export async function addCartItem(variantId: string, quantity: number) {
  const variant = await prisma.productVariant.findFirst({
    where: {
      id: variantId,
      isActive: true,
      product: { status: "ACTIVE" },
    },
    include: { inventory: true },
  });

  if (!variant) {
    throw new NotFoundError("Product option not found");
  }

  const available = variant.inventory
    ? Math.max(0, variant.inventory.onHand - variant.inventory.reserved)
    : 0;

  const { cartId } = await resolveCartOwner(true);
  if (!cartId) {
    throw new UnprocessableError("Could not initialize shopping bag");
  }

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId, variantId } },
  });
  const targetQty = (existing?.quantity ?? 0) + quantity;

  if (targetQty > available) {
    throw new UnprocessableError(
      available === 0
        ? "This item is currently out of stock"
        : `Only ${available} unit(s) available in stock`
    );
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: targetQty },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId, variantId, quantity: targetQty },
    });
  }

  return getHydratedCart();
}

export async function updateCartItemQuantity(itemId: string, quantity: number) {
  const { cartId } = await resolveCartOwner(false);
  if (!cartId) {
    throw new NotFoundError("Shopping bag not found");
  }

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId },
    include: { variant: { include: { inventory: true } } },
  });

  if (!item) {
    throw new NotFoundError("Item not found in your bag");
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
    return getHydratedCart();
  }

  const available = item.variant.inventory
    ? Math.max(
        0,
        item.variant.inventory.onHand - item.variant.inventory.reserved
      )
    : 0;

  if (quantity > available) {
    throw new UnprocessableError(
      `Only ${available} unit(s) available in stock`
    );
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity },
  });

  return getHydratedCart();
}

export async function removeCartItem(itemId: string) {
  const { cartId } = await resolveCartOwner(false);
  if (!cartId) {
    throw new NotFoundError("Shopping bag not found");
  }

  await prisma.cartItem.deleteMany({
    where: { id: itemId, cartId },
  });

  return getHydratedCart();
}

export async function applyCartCoupon(code: string) {
  const { cartId, customerProfileId } = await resolveCartOwner(false);
  if (!cartId) {
    throw new UnprocessableError("Add items to your bag before applying a coupon");
  }

  const cart = await prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: { categories: { select: { categoryId: true } } },
              },
            },
          },
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    throw new UnprocessableError("Add items to your bag before applying a coupon");
  }

  const couponItems = cart.items.map((item) => ({
    productId: item.variant.product.id,
    categoryIds: item.variant.product.categories.map((c) => c.categoryId),
    lineTotalPaise: calculateLineTotalPaise(
      item.variant.pricePaise,
      item.quantity
    ),
  }));

  const evaluation = await validateCouponForCart(
    code,
    couponItems,
    customerProfileId
  );

  if (!evaluation.valid) {
    throw new UnprocessableError(evaluation.reason);
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { couponCode: evaluation.code },
  });

  return getHydratedCart();
}

export async function removeCartCoupon() {
  const { cartId } = await resolveCartOwner(false);
  if (cartId) {
    await prisma.cart.update({
      where: { id: cartId },
      data: { couponCode: null },
    });
  }
  return getHydratedCart();
}
