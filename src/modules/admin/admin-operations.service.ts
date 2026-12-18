import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ConflictError, NotFoundError, UnprocessableError, ValidationError } from "@/lib/errors";
import { normalizeWhatsAppPhone } from "@/lib/whatsapp-links";
import { recordAuditLog } from "@/modules/audit/audit.service";
import type { AuthenticatedContext } from "@/modules/auth/rbac";
import type { z } from "zod";
import type {
  adminUserUpdateSchema,
  blogPostUpsertSchema,
  cmsPageUpsertSchema,
  couponUpsertSchema,
  faqUpsertSchema,
  storeSettingsUpdateSchema,
} from "./admin.schemas";

export async function listAdminCoupons() {
  return prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createAdminCoupon(
  input: z.infer<typeof couponUpsertSchema>,
  actor: AuthenticatedContext
) {
  const existing = await prisma.coupon.findUnique({
    where: { code: input.code },
  });
  if (existing) {
    throw new ConflictError("Coupon code already exists");
  }

  const created = await prisma.coupon.create({
    data: {
      code: input.code,
      description: input.description || null,
      discountType: input.discountType,
      discountValue: input.discountValue,
      maxDiscountPaise: input.maxDiscountPaise ?? null,
      minOrderPaise: input.minOrderPaise,
      usageLimitGlobal: input.usageLimitGlobal ?? null,
      usageLimitPerCustomer: input.usageLimitPerCustomer,
      firstOrderOnly: input.firstOrderOnly,
      startsAt: input.startsAt ? new Date(input.startsAt) : null,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      isActive: input.isActive,
    },
  });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "COUPON_CREATED",
    entityType: "Coupon",
    entityId: created.id,
    afterState: { code: created.code, discountType: created.discountType },
  });

  return created;
}

export async function toggleAdminCouponActive(
  couponId: string,
  isActive: boolean,
  actor: AuthenticatedContext
) {
  const existing = await prisma.coupon.findUnique({ where: { id: couponId } });
  if (!existing) throw new NotFoundError("Coupon not found");

  const updated = await prisma.coupon.update({
    where: { id: couponId },
    data: { isActive },
  });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "COUPON_TOGGLED",
    entityType: "Coupon",
    entityId: couponId,
    beforeState: { isActive: existing.isActive },
    afterState: { isActive: updated.isActive },
  });

  return updated;
}

export async function listAdminCustomers() {
  return prisma.customerProfile.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
          createdAt: true,
        },
      },
    },
  });
}

export async function getAdminCustomerById(profileId: string) {
  const customer = await prisma.customerProfile.findUnique({
    where: { id: profileId },
    include: {
      user: { select: { name: true, email: true, isActive: true, createdAt: true } },
      addresses: true,
      orders: { orderBy: { placedAt: "desc" }, take: 25 },
    },
  });
  if (!customer) throw new NotFoundError("Customer not found");
  return customer;
}

export async function getAdminContentBundle() {
  const [pages, faqs, blogPosts] = await Promise.all([
    prisma.page.findMany({ orderBy: { slug: "asc" } }),
    prisma.fAQ.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }] }),
    prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  return { pages, faqs, blogPosts };
}

export async function upsertAdminCmsPage(
  input: z.infer<typeof cmsPageUpsertSchema>,
  actor: AuthenticatedContext
) {
  const saved = await prisma.page.upsert({
    where: { slug: input.slug },
    update: {
      title: input.title,
      content: input.content,
      pageType: input.pageType,
      seoTitle: input.seoTitle || null,
      seoDescription: input.seoDescription || null,
      isPublished: input.isPublished,
      updatedByUserId: actor.userId,
    },
    create: {
      slug: input.slug,
      title: input.title,
      content: input.content,
      pageType: input.pageType,
      seoTitle: input.seoTitle || null,
      seoDescription: input.seoDescription || null,
      isPublished: input.isPublished,
      updatedByUserId: actor.userId,
    },
  });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "CMS_PAGE_SAVED",
    entityType: "Page",
    entityId: saved.id,
    afterState: { slug: saved.slug, isPublished: saved.isPublished },
  });

  return saved;
}

export async function upsertAdminFaq(
  input: z.infer<typeof faqUpsertSchema>,
  actor: AuthenticatedContext
) {
  const saved = input.id
    ? await prisma.fAQ.update({
        where: { id: input.id },
        data: {
          category: input.category,
          question: input.question,
          answer: input.answer,
          sortOrder: input.sortOrder,
          isPublished: input.isPublished,
        },
      })
    : await prisma.fAQ.create({
        data: {
          category: input.category,
          question: input.question,
          answer: input.answer,
          sortOrder: input.sortOrder,
          isPublished: input.isPublished,
        },
      });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "FAQ_SAVED",
    entityType: "FAQ",
    entityId: saved.id,
  });

  return saved;
}

export async function deleteAdminFaq(faqId: string, actor: AuthenticatedContext) {
  await prisma.fAQ.delete({ where: { id: faqId } });
  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "FAQ_DELETED",
    entityType: "FAQ",
    entityId: faqId,
  });
}

export async function upsertAdminBlogPost(
  input: z.infer<typeof blogPostUpsertSchema>,
  actor: AuthenticatedContext
) {
  const publishedAt = input.isPublished ? new Date() : null;
  const saved = input.id
    ? await prisma.blogPost.update({
        where: { id: input.id },
        data: {
          slug: input.slug,
          title: input.title,
          excerpt: input.excerpt || null,
          content: input.content,
          coverImageUrl: input.coverImageUrl || null,
          authorName: input.authorName,
          authorBio: input.authorBio || null,
          category: input.category,
          seoTitle: input.seoTitle || null,
          seoDescription: input.seoDescription || null,
          isPublished: input.isPublished,
          publishedAt,
        },
      })
    : await prisma.blogPost.create({
        data: {
          slug: input.slug,
          title: input.title,
          excerpt: input.excerpt || null,
          content: input.content,
          coverImageUrl: input.coverImageUrl || null,
          authorName: input.authorName,
          authorBio: input.authorBio || null,
          category: input.category,
          seoTitle: input.seoTitle || null,
          seoDescription: input.seoDescription || null,
          isPublished: input.isPublished,
          publishedAt,
        },
      });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "BLOG_POST_SAVED",
    entityType: "BlogPost",
    entityId: saved.id,
    afterState: { slug: saved.slug, isPublished: saved.isPublished },
  });

  return saved;
}

export async function listContactEnquiries() {
  return prisma.contactEnquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function updateEnquiryStatus(
  id: string,
  status: "NEW" | "IN_PROGRESS" | "RESOLVED"
) {
  return prisma.contactEnquiry.update({
    where: { id },
    data: { status },
  });
}

export async function getAdminStoreSettings() {
  return prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
}

export async function updateAdminStoreSettings(
  input: z.infer<typeof storeSettingsUpdateSchema>,
  actor: AuthenticatedContext
) {
  const before = await getAdminStoreSettings();
  let normalizedWhatsApp: string | null = null;
  if (input.whatsappNumber?.trim()) {
    normalizedWhatsApp = normalizeWhatsAppPhone(input.whatsappNumber.trim());
    if (!normalizedWhatsApp) {
      throw new ValidationError(
        "Enter a valid 10-digit Indian mobile number or international WhatsApp number with country code."
      );
    }
  }

  const updated = await prisma.storeSettings.update({
    where: { id: "default" },
    data: {
      brandName: input.brandName,
      tagline: input.tagline,
      logoUrl: input.logoUrl || null,
      supportEmail: input.supportEmail || null,
      supportPhone: input.supportPhone || null,
      whatsappNumber: normalizedWhatsApp,
      upiId: input.upiId?.trim() || null,
      upiPayeeName: input.upiPayeeName?.trim() || null,
      gstin: input.gstin || null,
      codEnabled: input.codEnabled,
      codMaxPaise: input.codMaxPaise ?? null,
      flatShippingPaise: input.flatShippingPaise,
      freeShippingThresholdPaise: input.freeShippingThresholdPaise ?? null,
      taxInclusive: input.taxInclusive,
      ...(input.businessAddress
        ? { businessAddress: input.businessAddress as Prisma.InputJsonValue }
        : {}),
      ...(input.homepageConfig
        ? { homepageConfig: input.homepageConfig as Prisma.InputJsonValue }
        : {}),
    },
  });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "STORE_SETTINGS_UPDATED",
    entityType: "StoreSettings",
    entityId: "default",
    beforeState: {
      brandName: before.brandName,
      codEnabled: before.codEnabled,
      flatShippingPaise: before.flatShippingPaise,
    },
    afterState: {
      brandName: updated.brandName,
      codEnabled: updated.codEnabled,
      flatShippingPaise: updated.flatShippingPaise,
    },
  });

  return updated;
}

export async function listAdminUsers() {
  return prisma.user.findMany({
    orderBy: [{ roleCode: "asc" }, { createdAt: "desc" }],
    take: 150,
    select: {
      id: true,
      name: true,
      email: true,
      roleCode: true,
      isActive: true,
      createdAt: true,
    },
  });
}

export async function updateAdminUserRole(
  input: z.infer<typeof adminUserUpdateSchema>,
  actor: AuthenticatedContext
) {
  if (
    input.userId === actor.userId &&
    (input.roleCode !== "SUPER_ADMIN" || !input.isActive)
  ) {
    throw new UnprocessableError(
      "You cannot demote or deactivate your own SUPER_ADMIN account."
    );
  }

  const target = await prisma.user.findUnique({ where: { id: input.userId } });
  if (!target) throw new NotFoundError("User not found");

  const role = await prisma.role.findUnique({ where: { code: input.roleCode } });

  const updated = await prisma.$transaction(async (tx) => {
    const nextUser = await tx.user.update({
      where: { id: input.userId },
      data: {
        roleCode: input.roleCode,
        roleId: role?.id ?? null,
        isActive: input.isActive,
      },
    });

    if (!input.isActive) {
      await tx.session.updateMany({
        where: { userId: input.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    return nextUser;
  });

  await recordAuditLog({
    actorUserId: actor.userId,
    actorRole: actor.roleCode,
    action: "USER_ROLE_UPDATED",
    entityType: "User",
    entityId: updated.id,
    beforeState: { roleCode: target.roleCode, isActive: target.isActive },
    afterState: { roleCode: updated.roleCode, isActive: updated.isActive },
  });

  return updated;
}
