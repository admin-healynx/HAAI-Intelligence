import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  try {
    await prisma.$executeRawUnsafe(`ALTER TABLE "public"."Profile" ADD COLUMN IF NOT EXISTS "cvRaw" TEXT;`);
    console.log("✅ cvRaw column added");
  } catch (e) { console.log("Note:", e.message); }
}
main().finally(() => prisma.$disconnect());
