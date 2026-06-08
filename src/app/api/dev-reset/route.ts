import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// DEV ONLY — full reset endpoint
// Hit: GET http://localhost:3000/api/dev-reset
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }
  try {
    const { prisma } = await import("@/lib/db");
    await prisma.certification.deleteMany();
    await prisma.project.deleteMany();
    await prisma.skill.deleteMany();
    await prisma.education.deleteMany();
    await prisma.experience.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();
    console.log("[DEV] Database reset complete");
    const res = NextResponse.json({ success: true, message: "Database cleared" });
    // Also clear the auth cookie
    res.cookies.delete("haai_token");
    return res;
  } catch(e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
