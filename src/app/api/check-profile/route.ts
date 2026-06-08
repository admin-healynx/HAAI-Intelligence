import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const { prisma } = await import("@/lib/db");
    const phone = req.nextUrl.searchParams.get("phone");
    
    if (!phone || phone.length !== 10) {
      return NextResponse.json({ exists: false });
    }

    const user = await prisma.user.findUnique({
      where: { phone },
      include: {
        profile: {
          include: {
            experiences: { take: 1 },
            skills: { take: 1 },
          }
        }
      }
    });

    const hasProfile = !!(
      user?.profile && (
        (user.profile.experiences?.length ?? 0) > 0 ||
        (user.profile.skills?.length ?? 0) > 0 ||
        user.profile.summary
      )
    );

    return NextResponse.json({ exists: hasProfile });
  } catch {
    return NextResponse.json({ exists: false });
  }
}
