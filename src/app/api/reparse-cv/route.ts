import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text || text.trim().length < 30)
      return NextResponse.json({ error: "No text provided" }, { status: 400 });

    const { parseCvWithAI } = await import("@/lib/ai");
    const parsed = await parseCvWithAI(text);
    return NextResponse.json({ success: true, parsed });
  } catch (e: any) {
    console.error("[REPARSE-CV]", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}