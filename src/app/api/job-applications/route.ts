import { type NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function getProfile(req: NextRequest) {
  const { verifySession } = await import("@/lib/auth");
  const { prisma } = await import("@/lib/db");
  const token = req.cookies.get("haai_token")?.value;
  if (!token) return null;
  const session = await verifySession(token);
  if (!session) return null;
  return prisma.profile.findUnique({ where: { userId: session.userId } });
}

export async function GET(req: NextRequest) {
  try {
    const { prisma } = await import("@/lib/db");
    const profile = await getProfile(req);
    if (!profile) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const apps = await prisma.jobApplication.findMany({
      where: { profileId: profile.id },
      orderBy: { appliedAt: "desc" },
    });
    return NextResponse.json({ applications: apps });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { prisma } = await import("@/lib/db");
    const profile = await getProfile(req);
    if (!profile) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    const app = await prisma.jobApplication.create({
      data: {
        profileId: profile.id,
        jobTitle:     body.jobTitle     || "Unknown Role",
        company:      body.company      || "Unknown Company",
        location:     body.location     || null,
        salary:       body.salary       || null,
        jobType:      body.jobType      || null,
        mode:         body.mode         || null,
        source:       body.source       || null,
        sourceUrl:    body.sourceUrl    || null,
        description:  body.description  || null,
        requirements: body.requirements || [],
        matchScore:   body.matchScore   || 0,
        status:       "applied",
      },
    });
    return NextResponse.json({ success: true, application: app });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}