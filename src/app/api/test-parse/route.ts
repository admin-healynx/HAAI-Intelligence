import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    const { parseCvWithAI } = await import("@/lib/ai");
    const result = await parseCvWithAI(text || "John Doe Software Engineer");
    return NextResponse.json({ success: true, parsed: result });
  } catch(e: any) {
    return NextResponse.json({ success: false, error: e.message });
  }
}
