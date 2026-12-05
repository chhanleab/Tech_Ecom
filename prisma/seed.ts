import { PrismaClient } from "@prisma/client";
import phones from "./phones.json";

const prisma = new PrismaClient();

async function seed() {
  const category = await prisma.category.upsert({
    where: { slug: "phones" },
    update: {},
    create: { name: "Phones", slug: "phones", description: "Smartphones", image: phones[0].images[0] }
  });
  for (const phone of phones) {
    await prisma.product.upsert({
      where: { slug: phone.slug },
      update: {},
      create: { ...phone, categoryId: category.id }
    });
  }
  console.log(`Catalog contains ${phones.length} sourced phone models.`);
}

seed().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
