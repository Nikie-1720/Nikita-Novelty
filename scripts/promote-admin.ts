import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const emailArg = process.argv[2]?.trim().toLowerCase();
  if (!emailArg) {
    console.error("Usage: pnpm admin:promote <user-email>");
    process.exit(1);
  }

  const role = await prisma.role.findUnique({
    where: { code: "SUPER_ADMIN" },
  });

  if (!role) {
    console.error(
      "SUPER_ADMIN role not found in database. Run `pnpm db:seed` first."
    );
    process.exit(1);
  }

  const user = await prisma.user.findUnique({
    where: { email: emailArg },
  });

  if (!user) {
    console.error(`No user found with email: ${emailArg}`);
    process.exit(1);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      roleCode: "SUPER_ADMIN",
      roleId: role.id,
      isActive: true,
    },
  });

  console.log(`Promoted ${user.email} to SUPER_ADMIN.`);
}

main()
  .catch((err) => {
    console.error("Failed to promote user:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
