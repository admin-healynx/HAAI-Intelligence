import { type NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { prisma } = await import("@/lib/db");
    const { verifySession } = await import("@/lib/auth");
    const token = req.cookies.get("haai_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const session = await verifySession(token);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    const app = await prisma.jobApplication.updateMany({
      where: { id: params.id, profile: { userId: session.userId } },
      data: {
        ...(body.status !== undefined    ? { status: body.status }   : {}),
        ...(body.notes  !== undefined    ? { notes:  body.notes }    : {}),
      },
    });
    return NextResponse.json({ success: true, updated: app.count });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { prisma } = await import("@/lib/db");
    const { verifySession } = await import("@/lib/auth");
    const token = req.cookies.get("haai_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const session = await verifySession(token);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await prisma.jobApplication.deleteMany({
      where: { id: params.id, profile: { userId: session.userId } },
    });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}