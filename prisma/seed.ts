import { PrismaClient, PageType, type RoleCode } from "@prisma/client";
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
} from "../src/modules/auth/permissions";
import { STORE_DEFAULT_PAGES } from "../src/modules/content/policy-defaults";

const prisma = new PrismaClient();

const INITIAL_CATEGORIES = [
  {
    name: "Saree Covers",
    slug: "saree-cover",
    description: "Protective storage covers crafted to preserve delicate silks and occasion drapes.",
    imageUrl: "/catalogue/saree-embroidered-group.jpg",
    sortOrder: 1,
  },
  {
    name: "Men's Shirt Covers",
    slug: "mens-shirt-cover",
    description: "Structured wardrobe and travel organizers tailored for crisp formal and ethnic shirts.",
    imageUrl: "/catalogue/mens-shirt-cover-clear.jpg",
    sortOrder: 2,
  },
  {
    name: "Blouse Covers",
    slug: "blouse-cover",
    description: "Dedicated compartment covers designed for embroidered and tailored saree blouses.",
    imageUrl: "/catalogue/blouse-cover-group.jpg",
    sortOrder: 3,
  },
  {
    name: "Pooja Bags",
    slug: "pooja-bag",
    description: "Ceremonial carry bags and thali covers designed for festive rituals and gifting.",
    imageUrl: "/catalogue/pooja-bag-group.jpg",
    sortOrder: 4,
  },
  {
    name: "Batua",
    slug: "batua",
    description: "Traditional potli and drawstring batua pouches crafted for weddings and festive occasions.",
    imageUrl: "/catalogue/batua-group.jpg",
    sortOrder: 5,
  },
  {
    name: "Shoe Covers",
    slug: "shoe-cover",
    description: "Dust-resistant travel and storage pouches for footwear protection.",
    imageUrl: null,
    sortOrder: 6,
  },
  {
    name: "Jewellery Boxes",
    slug: "jewellery-box",
    description: "Lined compartmentalized cases for rings, bangles, necklaces, and heirloom pieces.",
    imageUrl: "/catalogue/bangle-rod-cylindrical-group.jpg",
    sortOrder: 7,
  },
  {
    name: "Gift Boxes",
    slug: "gift-box",
    description: "Presentation-ready embroidered trousseau hampers & quilted gift packing cases.",
    imageUrl: "/catalogue/jewelry-12pocket-group.jpg",
    sortOrder: 8,
  },
  {
    name: "Pouches",
    slug: "pouches",
    description: "Hand-finished floral and elephant embroidered pouches for travel essentials, cosmetics, and keepsakes.",
    imageUrl: "/catalogue/pouch-embroidered-group.jpg",
    sortOrder: 9,
  },
  {
    name: "Watch Boxes",
    slug: "watch-box",
    description: "Glass-top faux-leather watch organizer cases with soft velvet cushions in 6, 9, and 12-slot formats.",
    imageUrl: "/catalogue/watch-box-group.jpg",
    sortOrder: 10,
  },
  {
    name: "Potli Bags",
    slug: "potli-bag",
    description: "Hand-embroidered bridal & festive silk potli bags in 13 signature designs with pearl handles.",
    imageUrl: "/catalogue/potli-d1-group.jpg",
    sortOrder: 11,
  },
  {
    name: "Elephant Printed Bags",
    slug: "elephant-printed-bags",
    description: "Structured trellis leatherette bags with royal elephant print, pearl-ring handle, and bead trim.",
    imageUrl: "/catalogue/elephant-bag-group.jpg",
    sortOrder: 12,
  },
  {
    name: "Designer Bags",
    slug: "designer-bags",
    description: "Handcrafted folk-art zipper canvas totes, botanical floral gift totes, and metallic heritage bags.",
    imageUrl: "/catalogue/designer-bags-group.jpg",
    sortOrder: 13,
  },
];

const INITIAL_PAGES = STORE_DEFAULT_PAGES.map((p) => ({
  slug: p.slug,
  title: p.title,
  pageType:
    p.pageType === "LEGAL" ? PageType.LEGAL : PageType.INFORMATIONAL,
  seoTitle: p.seoTitle,
  seoDescription: p.seoDescription,
  content: p.content,
  isPublished: true,
}));

const INITIAL_FAQS = [
  {
    category: "Orders & Customization",
    question: "Can I order bulk potli bags or saree covers for weddings and festive gifting?",
    answer:
      "Yes. You can message us directly on WhatsApp (+91 84528 31800) or submit an enquiry on our Contact page with quantities, designs, and delivery dates.",
    sortOrder: 1,
    isPublished: true,
  },
  {
    category: "Shipping & Delivery",
    question: "Where is Nikita Novelty's offline shop located?",
    answer:
      "Our shop is located at 2nd Phofalwadi, Near Surati Hotel, Bhuleshwar, Mumbai 400002. You can verify delivery serviceability for your pincode directly on the Checkout page.",
    sortOrder: 2,
    isPublished: true,
  },
  {
    category: "Payments & Billing",
    question: "What payment options are supported and do I receive a PDF bill?",
    answer:
      "We support UPI QR Code payments, Cash on Delivery (COD), and online Card payments when Razorpay gateway is configured. Every confirmed order generates a downloadable itemized PDF invoice on the server.",
    sortOrder: 3,
    isPublished: true,
  },
];

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Refusing to run development seed script in NODE_ENV=production."
    );
  }

  console.log("Seeding roles and granular permissions...");
  const permissionRecords = new Map<string, string>();
  for (const code of ALL_PERMISSIONS) {
    const perm = await prisma.permission.upsert({
      where: { code },
      update: {},
      create: { code, description: `Permission for ${code}` },
    });
    permissionRecords.set(code, perm.id);
  }

  const roleDescriptions: Record<RoleCode, { name: string; description: string }> = {
    SUPER_ADMIN: {
      name: "Super Administrator",
      description: "Full system ownership including settings, payments, and user roles",
    },
    ADMIN: {
      name: "Administrator",
      description: "Catalogue, inventory, orders, coupons, customers, and content management",
    },
    MANAGER: {
      name: "Store Manager",
      description: "Operations management for catalogue, inventory, orders, refunds, coupons, and customers",
    },
    STAFF: {
      name: "Operations Staff",
      description: "Order fulfilment, shipment tracking, and inventory updates",
    },
    SALESPERSON: {
      name: "Salesperson",
      description: "Customer support, order processing, and store inventory assistance",
    },
    CUSTOMER: {
      name: "Customer",
      description: "Standard storefront shopper account",
    },
  };

  for (const roleCode of Object.keys(roleDescriptions) as RoleCode[]) {
    const meta = roleDescriptions[roleCode];
    const role = await prisma.role.upsert({
      where: { code: roleCode },
      update: { name: meta.name, description: meta.description },
      create: {
        code: roleCode,
        name: meta.name,
        description: meta.description,
      },
    });

    const codes = DEFAULT_ROLE_PERMISSIONS[roleCode];
    for (const permCode of codes) {
      const permissionId = permissionRecords.get(permCode);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId,
        },
      });
    }
  }

  console.log("Seeding configurable StoreSettings...");
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {
      brandName: "Nikita Novelty",
      tagline: "Handcrafted Organizers, Gift Packaging & Ethnic Pouches",
      supportPhone: "+91 84528 31800",
      whatsappNumber: "918452831800",
      upiId: "8446156587@ibl",
      upiPayeeName: "TIWARI NIKITA NIPINDAR",
      businessAddress: {
        line1: "2nd Phofalwadi, Near Surati Hotel, Bhuleshwar",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400002",
        country: "India",
      },
      homepageConfig: {
        announcementText:
          "Nikita Novelty · Handcrafted Trousseau Storage, Bridal Potlis & Festive Gifting across India",
        heroOverline: "Nikita Novelty Atelier",
        heroTitle: "Refined Organization & Trousseau Packaging",
        heroSubtitle:
          "Thoughtfully tailored covers, jewellery cases, batuas, and festive gift boxes crafted for timeless preservation.",
        heroCtaLabel: "Explore Collection",
        heroCtaHref: "/shop",
      },
    },
    create: {
      id: "default",
      brandName: "Nikita Novelty",
      tagline: "Handcrafted Organizers, Gift Packaging & Ethnic Pouches",
      supportPhone: "+91 84528 31800",
      whatsappNumber: "918452831800",
      upiId: "8446156587@ibl",
      upiPayeeName: "TIWARI NIKITA NIPINDAR",
      currency: "INR",
      timezone: "Asia/Kolkata",
      codEnabled: true,
      taxInclusive: true,
      flatShippingPaise: 0,
      businessAddress: {
        line1: "2nd Phofalwadi, Near Surati Hotel, Bhuleshwar",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400002",
        country: "India",
      },
      homepageConfig: {
        announcementText:
          "Nikita Novelty · Handcrafted Trousseau Storage, Bridal Potlis & Festive Gifting across India",
        heroOverline: "Nikita Novelty Atelier",
        heroTitle: "Refined Organization & Trousseau Packaging",
        heroSubtitle:
          "Thoughtfully tailored covers, jewellery cases, batuas, and festive gift boxes crafted for timeless preservation.",
        heroCtaLabel: "Explore Collection",
        heroCtaHref: "/shop",
      },
    },
  });

  console.log("Seeding initial 9 product categories...");
  // Migrate legacy slug "embroidery-pouch" -> "pouches" cleanly if present
  const legacyPouch = await prisma.category.findUnique({
    where: { slug: "embroidery-pouch" },
  });
  if (legacyPouch) {
    await prisma.category.update({
      where: { id: legacyPouch.id },
      data: {
        name: "Pouches",
        slug: "pouches",
      },
    });
  }

  for (const cat of INITIAL_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
    });
  }

  console.log("Seeding baseline CMS policy pages...");
  for (const page of INITIAL_PAGES) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        content: page.content,
      },
      create: page,
    });
  }

  const existingFaqs = await prisma.fAQ.count();
  if (existingFaqs === 0) {
    console.log("Seeding baseline store FAQs...");
    await prisma.fAQ.createMany({ data: INITIAL_FAQS });
  }

  console.log("Seed completed cleanly (no fake orders or fake reviews created).");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
