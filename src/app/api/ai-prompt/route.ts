import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

// Strip markdown formatting for clean human-readable text
function cleanMarkdown(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, "")           // Remove # headings
    .replace(/\*\*(.+?)\*\*/g, "$1")        // Remove **bold**
    .replace(/\*(.+?)\*/g, "$1")            // Remove *italic*
    .replace(/`{3}[\s\S]*?`{3}/g, "")       // Remove code blocks
    .replace(/`(.+?)`/g, "$1")              // Remove inline code
    .replace(/^[\*\-\+]\s+/gm, "• ")        // Normalize bullets
    .replace(/^\d+\.\s+/gm, (m) => m)       // Keep numbered lists
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")     // Remove links, keep text
    .replace(/_{1,2}(.+?)_{1,2}/g, "$1")    // Remove underscores
    .replace(/\n{3,}/g, "\n\n")             // Max 2 blank lines
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, maxTokens = 1200 } = await req.json();
    if (!prompt) return NextResponse.json({ error: "No prompt" }, { status: 400 });

    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    // Prepend instruction to avoid markdown
    const fullPrompt = `IMPORTANT: Respond in plain text only. No markdown formatting. No asterisks, no hash symbols, no bullet dashes, no backticks, no bold markers. Write naturally as if speaking.\n\n${prompt}`;

    const msg = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: maxTokens,
      messages: [{ role: "user", content: fullPrompt }],
    });

    const rawText = (msg.content[0] as any).text || "";
    const cleanText = cleanMarkdown(rawText);

    return NextResponse.json({ text: cleanText });
  } catch (e: any) {
    console.error("[AI-PROMPT]", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
