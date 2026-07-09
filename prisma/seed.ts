import { PrismaClient } from "@prisma/client";
import { generateApiKey } from "../src/lib/names";

const prisma = new PrismaClient();

const SITES = [
  { name: "RedPulse", domain: "redpulse.io" },
  { name: "RenoveAI", domain: "renoveai.com" },
];

async function main() {
  for (const site of SITES) {
    const existing = await prisma.site.findUnique({ where: { domain: site.domain } });
    if (!existing) {
      const created = await prisma.site.create({
        data: { ...site, apiKey: generateApiKey() },
      });
      console.log(`Site: ${created.name} — trackingKey: ${created.trackingKey}`);
      console.log(`  apiKey: ${created.apiKey}`);
    }
  }

  console.log("Seed complete.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
