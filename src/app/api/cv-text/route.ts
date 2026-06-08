import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const { getUserFromToken } = await import("@/lib/auth");
    const { prisma } = await import("@/lib/db");

    const token = req.cookies.get("haai_token")?.value;
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const user = await getUserFromToken(token);
    if (!user) return NextResponse.json({ error: "Invalid session" }, { status: 401 });

    const profile = await prisma.profile.findUnique({
      where: { userId: user.id },
      select: { rawCvText: true, cvHtml: true, cvRaw: true, cvFileName: true },
    });

    return NextResponse.json({
      html: profile?.cvHtml || null,
      text: profile?.rawCvText || null,
      raw: profile?.cvRaw || null,
      fileName: profile?.cvFileName || null,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
