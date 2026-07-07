import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
function generateTrackingId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 12; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@webtrack.local";
  const password = process.env.ADMIN_PASSWORD || "webtrack2024";

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash },
  });

  const sites = [
    { name: "RedPulse", domain: "redpulse.io" },
    { name: "RenoveAI", domain: "renoveai.com" },
  ];

  for (const site of sites) {
    const existing = await prisma.site.findFirst({ where: { domain: site.domain } });
    if (!existing) {
      await prisma.site.create({
        data: { ...site, trackingId: generateTrackingId() },
      });
    }
  }

  console.log("Seed complete.");
  console.log(`Admin: ${email} / ${password}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
