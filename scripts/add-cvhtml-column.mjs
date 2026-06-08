import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("Adding cvHtml column to Profile table...");
  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "public"."Profile" ADD COLUMN IF NOT EXISTS "cvHtml" TEXT;`
    );
    console.log("✅ Done! cvHtml column added.");
    console.log("\nNext steps:");
    console.log("  node scripts/reset-db.mjs");
    console.log("  npm run dev");
  } catch (e) {
    console.error("❌ Error:", e.message);
  }
}

main().finally(() => prisma.$disconnect());
