/**
 * HAAI Database Inspector
 * Run: node scripts/check-db.mjs
 * Shows all stored data
 */
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("\n📊 HAAI Database Contents\n" + "=".repeat(50));

  const users = await prisma.user.findMany({
    include: {
      profile: {
        include: {
          experiences: true, skills: true,
          education: true, projects: true, certifications: true
        }
      },
      sessions: true
    }
  });

  console.log(`\n👥 Users: ${users.length}`);
  for (const u of users) {
    console.log(`\n  📱 ${u.phone} | ${u.name || "(no name)"} | ${u.email || "no email"}`);
    console.log(`     Sessions: ${u.sessions.length}`);
    if (u.profile) {
      const p = u.profile;
      console.log(`     Role: ${p.role || "—"}`);
      console.log(`     Summary: ${p.summary ? "✓ " + p.summary.slice(0,60) + "..." : "—"}`);
      console.log(`     Experiences: ${p.experiences.length}`);
      p.experiences.forEach(e => console.log(`       → ${e.role} @ ${e.company} (${e.period})`));
      console.log(`     Skills: ${p.skills.length}`);
      const bycat = {};
      p.skills.forEach(s => { if(!bycat[s.category]) bycat[s.category]=[]; bycat[s.category].push(s.name); });
      Object.entries(bycat).forEach(([c,s]) => console.log(`       ${c}: ${s.join(", ")}`));
      console.log(`     Education: ${p.education.length}`);
      p.education.forEach(e => console.log(`       → ${e.degree} @ ${e.institute}`));
      console.log(`     Projects: ${p.projects.length}`);
      console.log(`     Certifications: ${p.certifications.length}`);
      p.certifications.forEach(c => console.log(`       → ${c.name}`));
    } else {
      console.log(`     ⚠️  No profile`);
    }
  }
  console.log("\n" + "=".repeat(50));
}

main().catch(e => { console.error(e); process.exit(1); })
      .finally(() => prisma.$disconnect());
