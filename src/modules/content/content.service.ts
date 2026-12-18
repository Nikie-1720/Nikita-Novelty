import "server-only";
import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import { AppError } from "@/lib/errors";
import {
  contactEnquirySchema,
  type ContactEnquiryInput,
} from "./content.schemas";
import { STORE_PAGE_FALLBACK_MAP } from "./policy-defaults";

export { contactEnquirySchema, type ContactEnquiryInput };

export interface CmsPageDto {
  slug: string;
  title: string;
  content: string;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: Date | null;
  fromDatabase: boolean;
}

export async function getPublishedPageBySlug(
  slug: string
): Promise<CmsPageDto | null> {
  const fallback = STORE_PAGE_FALLBACK_MAP[slug];

  if (!hasDatabaseConfig()) {
    if (!fallback) return null;
    return {
      slug,
      title: fallback.title,
      content: fallback.content,
      seoTitle: fallback.seoTitle,
      seoDescription: fallback.seoDescription,
      updatedAt: null,
      fromDatabase: false,
    };
  }

  try {
    const page = await prisma.page.findFirst({
      where: { slug, isPublished: true },
    });

    if (page) {
      return {
        slug: page.slug,
        title: page.title,
        content: page.content,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        updatedAt: page.updatedAt,
        fromDatabase: true,
      };
    }

    if (fallback) {
      return {
        slug,
        title: fallback.title,
        content: fallback.content,
        seoTitle: fallback.seoTitle,
        seoDescription: fallback.seoDescription,
        updatedAt: null,
        fromDatabase: false,
      };
    }

    return null;
  } catch {
    if (!fallback) return null;
    return {
      slug,
      title: fallback.title,
      content: fallback.content,
      seoTitle: null,
      seoDescription: null,
      updatedAt: null,
      fromDatabase: false,
    };
  }
}

export async function getPublishedFaqs() {
  if (!hasDatabaseConfig()) {
    return [];
  }

  try {
    return await prisma.fAQ.findMany({
      where: { isPublished: true },
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    });
  } catch {
    return [];
  }
}

export async function listPublishedBlogPosts() {
  if (!hasDatabaseConfig()) {
    return [];
  }

  try {
    return await prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverImageUrl: true,
        authorName: true,
        category: true,
        publishedAt: true,
      },
    });
  } catch {
    return [];
  }
}

export async function getPublishedBlogPostBySlug(slug: string) {
  if (!hasDatabaseConfig()) {
    return null;
  }

  try {
    return await prisma.blogPost.findFirst({
      where: { slug, isPublished: true },
    });
  } catch {
    return null;
  }
}

/**
 * Persists a customer contact enquiry into PostgreSQL.
 */
export async function submitContactEnquiry(input: ContactEnquiryInput) {
  if (!hasDatabaseConfig()) {
    throw new AppError(
      "Database is not configured yet. Please configure DATABASE_URL to accept enquiries.",
      503,
      "SERVICE_UNAVAILABLE"
    );
  }

  return prisma.contactEnquiry.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone || null,
      subject: input.subject,
      message: input.message,
      productId: input.productId ?? null,
      status: "NEW",
    },
    select: {
      id: true,
      createdAt: true,
    },
  });
}
