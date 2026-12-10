import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seed() {
  const departments = ["Laptops", "Phones", "Audio", "Wearables", "Accessories"];
  for (const name of departments) {
    const slug = name.toLowerCase();
    await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug, sortOrder: departments.indexOf(name), description: name, image: "/thynet-logo.png" }
    });
  }
}

seed().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
