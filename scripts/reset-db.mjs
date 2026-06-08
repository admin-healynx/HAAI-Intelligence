/**
 * HAAI Full Reset Script
 * Clears ALL database tables
 * Run: node scripts/reset-db.mjs
 *
 * After running this, also clear browser storage:
 * Open browser DevTools → Console → paste:
 * localStorage.clear(); sessionStorage.clear(); location.reload();
 */
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("🗑️  Resetting HAAI database...\n");
  const tables = ["certification","project","skill","education","experience","profile","session","user"];
  for (const t of tables) {
    const count = await prisma[t].deleteMany();
    console.log(`  ✓ ${t}: deleted ${count.count} rows`);
  }
  console.log("\n✅ DB reset complete!\n");
  console.log("⚠️  Also clear browser storage by running in browser console:");
  console.log('   localStorage.clear(); sessionStorage.clear(); location.reload();');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
